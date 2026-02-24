const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');
const Comment = require('../models/Comment');
const { authorize } = require('../middleware/roleMiddleware');

router.patch("/:id", authorize("MANAGER", "USER"), async (req,res) =>    {
    const comment = await Comment.findById(req.params.id);

    if(req.user.role !== 'MANAGER' && comment.user.toString() !== req.user._id.toString()){
        return res.status(403).json({message: "Not Allowed"});
    }

    comment.comment = req.body.comment || comment.comment;
    await comment.save();
    res.json({message : "Comment Updated",comment});
});

router.delete("/:id",authorize("MANAGER", "USER"),async(req,res) =>{
    const comment = await Comment.findById(req.params.id);  
    if(req.user.role !== 'MANAGER' && comment.user.toString() !== req.user._id.toString()){
        return res.status(403).json({message: "Not Allowed"});
    }
    await comment.deleteOne();
    res.json({message : "Comment Deleted"});
}
);

module.exports = router;