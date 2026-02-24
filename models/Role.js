const mpngoose = require('mongoose');

const roleSchema = new mpngoose.Schema({
    name: {
        type: String, 
        enum : ['MANAGER','SUPPORT','USER'],
        required: true,
         unique: true}
});

module.exports  = mpngoose.model('Role', roleSchema);