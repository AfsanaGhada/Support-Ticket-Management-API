const mongoose = require('mongoose');
const Ticket = require('./Ticket');

const statusLogSchema = new mongoose.Schema({
    Ticket: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: true
    },  
    oldStatus: String,
    newStatus: String,
    changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    changedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('StatusLog', statusLogSchema);  