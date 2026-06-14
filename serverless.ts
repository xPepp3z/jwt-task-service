import type { AWS } from '@serverless/typescript';

const service = 'jwt-task-service';
const runtime = 'nodejs20.x';
const region = 'eu-west-1';
const stage = '${opt:stage, "dev"}';
const accountId = '${aws:accountId}';
const layerName = `${service}-modules-layer`;
const layerVersion =
  process.env.LAYER_VERSION ?? process.env.LayerVersion ?? '1';

const usersTable = `${service}-users-\${sls:stage}`;
const tasksTable = `${service}-tasks-\${sls:stage}`;
const layerArn = `arn:aws:lambda:\${aws:region}:${accountId}:layer:${layerName}:${layerVersion}`;

const functionsConfig: AWS = {
  service,
  frameworkVersion: '3',
  useDotenv: true,
  provider: {
    name: 'aws',
    runtime,
    region,
    stage,
    environment: {
      NODE_OPTIONS: '--enable-source-maps',
      JWT_SECRET: '${env:JWT_SECRET}',
      USERS_TABLE: usersTable,
      TASKS_TABLE: tasksTable,
    },
    iam: {
      role: {
        statements: [
          {
            Effect: 'Allow',
            Action: [
              'dynamodb:BatchWriteItem',
              'dynamodb:DeleteItem',
              'dynamodb:GetItem',
              'dynamodb:PutItem',
              'dynamodb:Query',
              'dynamodb:Scan',
              'dynamodb:UpdateItem',
            ],
            Resource: [
              { 'Fn::GetAtt': ['UsersTable', 'Arn'] },
              { 'Fn::Sub': '${UsersTable.Arn}/index/*' },
              { 'Fn::GetAtt': ['TasksTable', 'Arn'] },
              { 'Fn::Sub': '${TasksTable.Arn}/index/*' },
            ],
          },
        ],
      },
    },
  },
  package: {
    patterns: [
      'dist/**',
      'package.json',
      '!node_modules/**',
      '!layer/**',
      '!src/**',
      '!test/**',
      '!*.ts',
      '!tsconfig*.json',
      '!jest.config.cjs',
      '!eslint.config.ts',
    ],
  },
  functions: {
    api: {
      handler: 'dist/src/lambda.handler',
      layers: [layerArn],
      events: [
        {
          httpApi: {
            path: '/{proxy+}',
            method: 'ANY',
          },
        },
        {
          httpApi: {
            path: '/',
            method: 'ANY',
          },
        },
      ],
    },
  },
  resources: {
    Resources: {
      UsersTable: {
        Type: 'AWS::DynamoDB::Table',
        Properties: {
          TableName: usersTable,
          BillingMode: 'PAY_PER_REQUEST',
          AttributeDefinitions: [
            {
              AttributeName: 'id',
              AttributeType: 'S',
            },
            {
              AttributeName: 'email',
              AttributeType: 'S',
            },
          ],
          KeySchema: [
            {
              AttributeName: 'id',
              KeyType: 'HASH',
            },
          ],
          GlobalSecondaryIndexes: [
            {
              IndexName: 'emailIndex',
              KeySchema: [
                {
                  AttributeName: 'email',
                  KeyType: 'HASH',
                },
              ],
              Projection: {
                ProjectionType: 'ALL',
              },
            },
          ],
        },
      },
      TasksTable: {
        Type: 'AWS::DynamoDB::Table',
        Properties: {
          TableName: tasksTable,
          BillingMode: 'PAY_PER_REQUEST',
          AttributeDefinitions: [
            {
              AttributeName: 'id',
              AttributeType: 'S',
            },
            {
              AttributeName: 'user',
              AttributeType: 'S',
            },
          ],
          KeySchema: [
            {
              AttributeName: 'id',
              KeyType: 'HASH',
            },
          ],
          GlobalSecondaryIndexes: [
            {
              IndexName: 'userIndex',
              KeySchema: [
                {
                  AttributeName: 'user',
                  KeyType: 'HASH',
                },
              ],
              Projection: {
                ProjectionType: 'ALL',
              },
            },
          ],
        },
      },
    },
  },
};

const layerConfig: AWS = {
  service: `${service}-layer`,
  frameworkVersion: '3',
  provider: {
    name: 'aws',
    runtime,
    region,
    stage,
  },
  layers: {
    deps: {
      path: 'layer',
      name: layerName,
      description: `${service} node modules layer`,
      compatibleRuntimes: [runtime],
    },
  },
  package: {
    excludeDevDependencies: false,
    patterns: ['layer/nodejs/node_modules/**', '!layer/nodejs/package*.json'],
  },
};

const serverlessConfig =
  process.env.DEPLOY === 'functions' ? functionsConfig : layerConfig;

module.exports = serverlessConfig;
