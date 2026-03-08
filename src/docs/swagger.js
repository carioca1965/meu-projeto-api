/**
 * OpenAPI 3.0 specification for the Orders API.
 * Served at /api-docs (Swagger UI).
 */
module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'API de Pedidos',
    version: '1.0.0',
    description: 'API para gerenciar pedidos: criação, leitura, atualização e exclusão. Dados persistidos em PostgreSQL.'
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Servidor local' }
  ],
  paths: {
    '/auth/login': {
      post: {
        summary: 'Login (obter token JWT)',
        description: 'Envia username e password. Retorna um JWT para usar no header: Authorization: Bearer <token> em todas as rotas de /order.',
        tags: ['Autenticação'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Token gerado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' }
              }
            }
          },
          400: { description: 'username ou password não informados' },
          401: { description: 'Credenciais inválidas' }
        }
      }
    },
    '/order': {
      post: {
        summary: 'Criar novo pedido',
        security: [{ bearerAuth: [] }],
        description: 'Cria um pedido. O body usa o formato de entrada (numeroPedido, valorTotal, dataCriacao, items). A API persiste no formato mapeado (orderId, value, creationDate, items com productId, quantity, price).',
        tags: ['Pedidos'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/OrderInput' },
              example: {
                numeroPedido: 'v10089015vdb-01',
                valorTotal: 10000,
                dataCriacao: '2023-07-19T12:24:11.5299601+00:00',
                items: [
                  { idItem: '2434', quantidadeItem: 1, valorItem: 1000 }
                ]
              }
            }
          }
        },
        responses: {
          201: {
            description: 'Pedido criado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OrderResponse' }
              }
            }
          },
          400: { $ref: '#/components/responses/BadRequest' },
          409: {
            description: 'Pedido já existe (numeroPedido duplicado)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/order/list': {
      get: {
        summary: 'Listar todos os pedidos',
        security: [{ bearerAuth: [] }],
        description: 'Retorna todos os pedidos com seus itens.',
        tags: ['Pedidos'],
        responses: {
          200: {
            description: 'Lista de pedidos',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/OrderResponse' }
                }
              }
            }
          }
        }
      }
    },
    '/order/{orderId}': {
      get: {
        summary: 'Obter pedido por ID',
        security: [{ bearerAuth: [] }],
        description: 'Retorna os dados do pedido pelo número (orderId).',
        tags: ['Pedidos'],
        parameters: [
          {
            name: 'orderId',
            in: 'path',
            required: true,
            schema: { type: 'string', example: 'v10089016vdb' }
          }
        ],
        responses: {
          200: {
            description: 'Pedido encontrado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OrderResponse' }
              }
            }
          },
          404: { $ref: '#/components/responses/NotFound' }
        }
      },
      put: {
        summary: 'Atualizar pedido',
        security: [{ bearerAuth: [] }],
        description: 'Atualiza o pedido identificado por orderId na URL. Body no mesmo formato do POST.',
        tags: ['Pedidos'],
        parameters: [
          {
            name: 'orderId',
            in: 'path',
            required: true,
            schema: { type: 'string', example: 'v10089016vdb' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/OrderInput' }
            }
          }
        },
        responses: {
          200: {
            description: 'Pedido atualizado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OrderResponse' }
              }
            }
          },
          400: { $ref: '#/components/responses/BadRequest' },
          404: { $ref: '#/components/responses/NotFound' }
        }
      },
      delete: {
        summary: 'Deletar pedido',
        security: [{ bearerAuth: [] }],
        description: 'Remove o pedido e seus itens.',
        tags: ['Pedidos'],
        parameters: [
          {
            name: 'orderId',
            in: 'path',
            required: true,
            schema: { type: 'string', example: 'v10089016vdb' }
          }
        ],
        responses: {
          204: { description: 'Pedido deletado (sem corpo)' },
          404: { $ref: '#/components/responses/NotFound' }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token obtido em POST /auth/login'
      }
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', example: 'admin' },
          password: { type: 'string', example: 'admin123' }
        }
      },
      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT para usar em Authorization: Bearer <token>' },
          expiresIn: { type: 'string', example: '24h' }
        }
      },
      OrderInput: {
        type: 'object',
        required: ['numeroPedido', 'valorTotal', 'dataCriacao', 'items'],
        properties: {
          numeroPedido: { type: 'string', description: 'Número do pedido (persistido como orderId)' },
          valorTotal: { type: 'number', description: 'Valor total' },
          dataCriacao: { type: 'string', format: 'date-time', description: 'Data de criação (ISO)' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['idItem', 'quantidadeItem', 'valorItem'],
              properties: {
                idItem: { type: 'string', description: 'ID do item (persistido como productId numérico)' },
                quantidadeItem: { type: 'integer', description: 'Quantidade' },
                valorItem: { type: 'number', description: 'Preço do item' }
              }
            }
          }
        }
      },
      OrderResponse: {
        type: 'object',
        properties: {
          orderId: { type: 'string' },
          value: { type: 'number' },
          creationDate: { type: 'string', format: 'date-time' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                productId: { type: 'integer' },
                quantity: { type: 'integer' },
                price: { type: 'number' }
              }
            }
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', description: 'Mensagem de erro' }
        }
      }
    },
    responses: {
      BadRequest: {
        description: 'Requisição inválida (campos obrigatórios faltando ou formato incorreto)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' }
          }
        }
      },
      NotFound: {
        description: 'Pedido não encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' }
          }
        }
      }
    }
  }
};
