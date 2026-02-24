const mongoose = require('mongoose');
const ticketSchema = new mongoose.Schema({
    title: String,

    description: {type: String, required: true},
    status: 
    {
        type: String,
        enum: ['OPEN', 'IN_PROGRESS', 'CLOSED'],
         default: 'OPEN'
    },
    priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH'],
        default: 'MEDIUM'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: true},
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
         default: null}
}, {timestamps: true});

module.exports = mongoose.model('Ticket', ticketSchema);