const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');
const Ticket = require('../models/Ticket');
const StatusLog = require('../models/StatusLog');
const Comment = require('../models/Comment');
const {authorize} = require('../middleware/roleMiddleware');
const { authenticate } = require('../middleware/authmiddleware');

router.post("/",authenticate,async(req,res) =>{
    try{
        const {title,description,priority, assignedTo } = req.body;

        if(!title || title.length < 5){
            return res.status(400).json({message : "Title minimum length is 5 characters"});
        }
        if(!description || description.length < 10){
            return res.status(400).json({message : "Description minimum length is 10 characters"});
        }

        if(!priority || !['LOW','MEDIUM','HIGH'].includes(priority)){
            return res.status(400).json({message : "Invalid Priority Value"});
        }
        const ticket = new Ticket({
            title,
            description,
            status: "OPEN",
            priority,
            createdBy: req.user.userId, 
            assignedTo: assignedTo || null
    });
        await ticket.save();
        res.status(201).json({message : "Ticket Created Successfully",ticket});
    }
    catch(err){
        res.status(500).json({message :err.message});
    }
});

router.get("/",authenticate,async(req,res) =>{
    try{
        let tickets;

        if(req.user.role === 'USER'){
            tickets = await ticket.find({createdBy : req.user._id}).populate('createdBy','name').populate('assignTo','name');
        }
        else if(req.user.role === 'SUPPORT'){
            tickets = await ticket.find({assignedTo : req.user._id}).populate('createdBy','name').populate('assignedTo','name');
        }
        else{
            tickets = await Ticket.find().populate('createdBy','name').populate('assignedTo','name');
        }

        res.json({tickets});
    }
    catch(err){
        res.status(500).json({message :err.message});
    }
});
const allowedTransactions = {
    open : ['OPEN','IN_PROGRESS'],
    in_progress : ['IN_PROGRESS','CLOSED'],
    closed : ['CLOSED']
}
router.put("/:id/status",authorize,async(req,res) =>
{
    try{
        const ticket = await Ticket.findById(req.params.id);
        const newStatus = req.body.status;

        if(!allowedTransactions[ticket.status].includes(newStatus)){
            return res.status(400).json({message : `Invalid status transition from ${ticket.status} to ${newStatus}`});
        }

        const oldStatus = ticket.status;
        ticket.status = newStatus;

        await ticket.save();

        await StatusLog.create({
            ticket : ticket._id,
            oldStatus,
            newStatus,
            changedBy : req.user._id,
            changedAt : new Date()
        });
        res.status(200).json({message : "Status Updated SuccsessFully"});
    }
    catch(err)
    {
        res.status(500).json({message :err.message});
    }
});

router.post("/:id/comments",authorize,async(req,res) =>
{
    try{
        const ticket = await Ticket.findById(req.params.id);
        if(!ticket){
            return res.status(404).json({message : "Ticket Not Found"});
        }

        if(req.user.role === 'USER' && !ticket.createdBy.equals(req.user._id)){
            return res.status(403).json({message : "You are not allowed"});
        }

         
        if(req.user.role === 'SUPPORT' && !ticket.assignTo?.equals(req.user._id)){
            return res.status(403).json({message : "You are not allowed"});
        }

        const comment = new Comment({
            ticket : req.params.id,
            user : req.user._id,
            comment : req.body.comment,
            createdAt : new Date()
        })
        await comment.save();

        res.status(201).json({message : "Comment Added Successfully",comment});


    }
    catch(err){
        res.status(500).json({message :err.message});
    }
});

router.get("/:id/comments",authorize,async(req,res) =>
{
    const comments = await Comment.find({ticket : req.params.id}).populate('user','name');
    res.json({comments});
});

router.patch("/:id/assign",authorize("MANAGER","SUPPORT"),async(req,res)=>{
    try{
        const {userId} = req.body;

        const user = await User.findById(userId);

        if(!user)return res.status(404).json({ message: "User not found" });

    if (user.role === "USER") {
      return res.status(400).json({ message: "Cannot assign ticket to USER role" });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { assignedTo: userId },
      { new: true }
    );

    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id",authorize("MANAGER"),async(req,res) =>
{
    await Ticket.findByIdAndDelete(req.params.id);
    res.json({message : "Ticket Deleted Successfully"});
});

module.exports = router;


