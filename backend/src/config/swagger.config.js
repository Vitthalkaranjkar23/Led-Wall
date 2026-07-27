const swaggerJsdoc = require('swagger-jsdoc')

const options = {
  definition: {
    openapi: '3.1.0',
    info: {
      title: 'High-Throughput Wallet System API',
      version: '1.0.0',
      description: 'Production-grade fintech wallet system with authentication, wallet management, transactions, payments, and notifications.',
      contact: {
        name: 'API Support',
        email: 'support@walletsystem.io',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: '/api/v1',
        description: 'v1 API',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Access token obtained from /auth/login',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'An error occurred' },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            total: { type: 'integer', example: 100 },
            totalPages: { type: 'integer', example: 5 },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            phone: { type: 'string', example: '+919876543210' },
            avatar_url: { type: 'string', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Wallet: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            user_id: { type: 'integer', example: 1 },
            balance: { type: 'number', format: 'decimal', example: 1000.0 },
            currency: { type: 'string', example: 'INR' },
            status: { type: 'string', enum: ['ACTIVE', 'FROZEN'], example: 'ACTIVE' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            wallet_id: { type: 'integer', example: 1 },
            type: { type: 'string', enum: ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER_DEBIT', 'TRANSFER_CREDIT'], example: 'DEPOSIT' },
            amount: { type: 'number', format: 'decimal', example: 500.0 },
            balance_after: { type: 'number', format: 'decimal', example: 1500.0 },
            reference_id: { type: 'string', format: 'uuid' },
            description: { type: 'string', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Notification: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            type: { type: 'string', example: 'DEPOSIT' },
            title: { type: 'string', example: 'Deposit Successful' },
            message: { type: 'string', example: '₹500.00 deposited to your wallet' },
            is_read: { type: 'boolean', example: false },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        PaymentOrder: {
          type: 'object',
          properties: {
            order_id: { type: 'string', format: 'uuid' },
            amount: { type: 'number', format: 'decimal', example: 1000.0 },
            currency: { type: 'string', example: 'INR' },
            provider: { type: 'string', example: 'mock' },
            status: { type: 'string', enum: ['PENDING', 'COMPLETED', 'FAILED'] },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
              example: { success: false, message: 'Token missing or invalid' },
            },
          },
        },
        Forbidden: {
          description: 'Access denied',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        TooManyRequests: {
          description: 'Rate limit exceeded',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
}

module.exports = swaggerJsdoc(options)
