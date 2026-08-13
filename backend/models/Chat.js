import { DataTypes } from 'sequelize';
import sequelize from '../configs/db.js';
import User from './User.js';

const Chat = sequelize.define('Chat', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
    },
    userName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'New Chat',
    },
    // messages stored as JSONB array
    messages: {
        type: DataTypes.JSONB,
        defaultValue: [],
    },
}, {
    tableName: 'chats',
    timestamps: true,
});

Chat.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Chat, { foreignKey: 'userId' });

export default Chat;
