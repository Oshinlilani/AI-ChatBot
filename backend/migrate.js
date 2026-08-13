import 'dotenv/config';
import { Sequelize } from 'sequelize';
import { up as createUsers } from './migrations/001_create_users.js';
import { up as createChats } from './migrations/002_create_chats.js';
import { up as createTransactions } from './migrations/003_create_transactions.js';

const sequelize = new Sequelize(
    process.env.PG_DATABASE,
    process.env.PG_USER,
    process.env.PG_PASSWORD,
    {
        host: process.env.PG_HOST,
        port: Number(process.env.PG_PORT) || 5432,
        dialect: 'postgres',
        logging: false,
    }
);

const runMigrations = async () => {
    const queryInterface = sequelize.getQueryInterface();

    try {
        await sequelize.authenticate();
        console.log('Connected to PostgreSQL');

        // Enable pgcrypto for gen_random_uuid()
        await sequelize.query('CREATE EXTENSION IF NOT EXISTS pgcrypto;');

        console.log('Running migration: 001_create_users');
        await createUsers(queryInterface, Sequelize);

        console.log('Running migration: 002_create_chats');
        await createChats(queryInterface, Sequelize);

        console.log('Running migration: 003_create_transactions');
        await createTransactions(queryInterface, Sequelize);

        console.log('All migrations completed successfully');
    } catch (error) {
        console.error('Migration failed:', error.message);
    } finally {
        await sequelize.close();
    }
};

runMigrations();
