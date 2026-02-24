const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post("/register",async(req,res)=>{
    try{
        const {name,email,password,role} = req.body;
        const existing  = await User.findOne({email});
        if(existing){
            return res.status(400).json({message : "Email Already Exists"});

        }
        const hashedPassword = await bcrypt.hash(password,10);

        const user = new User({
            name,
            email,
            password : hashedPassword,
            role
        });
        await user.save();

        res.status(201).json({message : "User Registered Successfully"});   

    }

    catch(err){
        res.status(500).json({message :err.message});
    }


})

router.post("/login",async(req,res)=>
{
    try{
        const {email,password} = req.body;
        const user = await User.findOne({email}).populate('role');
        if(!user){
            return res.status(400).json({message : "User Not Found"});
        }  

        const validPassword =  await bcrypt.compare(password,user.password);
        if(!validPassword){
            return res.status(400).json({message : "Wrong Password"});
        }
        const token = jwt.sign({userId:user._id,role:user.role.name},process.env.JWT_SECRET,{expiresIn:"1d"});
        res.status(200).json({message : "Login Successful",token});
    }
    catch(err){
        res.status(500).json({message :err.message});
    }
})

module.exports = router;
