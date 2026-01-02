# NFT Marketplace Backend - Prisma + MySQL Setup

This backend has been converted from Sequelize + PostgreSQL to Prisma + MySQL.

## Prerequisites

1. **MySQL Server**: Make sure MySQL is installed and running on your system
2. **Node.js**: Version 18.0.0 or higher
3. **npm**: Package manager

## Database Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the environment file and update the database credentials:

```bash
cp env.example .env
```

Update the following variables in `.env`:

```env
# Database Configuration (MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nft_marketplace
DB_USER=root
DB_PASSWORD=your_actual_password
DATABASE_URL=mysql://root:your_actual_password@localhost:3306/nft_marketplace
```

### 3. Create MySQL Database

Connect to your MySQL server and create the database:

```sql
CREATE DATABASE nft_marketplace;
```

### 4. Generate Prisma Client

```bash
npm run db:generate
```

### 5. Run Database Migrations

```bash
npm run db:migrate
```

### 6. Seed the Database (Optional)

```bash
npm run db:seed
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:seed` - Seed database with test data

## Database Schema

The database includes the following models:

- **User**: User accounts and authentication
- **Wallet**: Blockchain wallet addresses and encrypted keys
- **NFT**: NFT tokens and metadata
- **Listing**: Marketplace listings
- **Transaction**: Purchase/sale transactions
- **AuditLog**: System audit trail

## Migration from Sequelize

The following changes were made during migration:

1. **Database Provider**: Changed from PostgreSQL to MySQL
2. **ORM**: Replaced Sequelize with Prisma
3. **Schema Definition**: Converted Sequelize models to Prisma schema
4. **Relations**: Updated relationship definitions with proper naming
5. **Configuration**: Updated database connection configuration

## Troubleshooting

### Common Issues

1. **Connection Error**: Verify MySQL is running and credentials are correct
2. **Schema Validation**: Run `npm run db:generate` after schema changes
3. **Migration Issues**: Use `npm run db:push` for development, `npm run db:migrate` for production

### Database Connection Test

The application includes a connection test that will run on startup. Check the console output for connection status.
