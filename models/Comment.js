const mongoose = require('mongoose');
const Ticket = require('./Ticket');

const commentSchema = new mongoose.Schema({
    Ticket :{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: true
    },
    user :{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    comment :{
        type: String,
        required:true}

    },
    {timestamps: true}

);

module.exports = mongoose.model('Comment', commentSchema);

