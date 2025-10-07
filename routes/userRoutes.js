const express = require('express');
const router = express.Router();
const User = require('../models/user');
const {jwtAuthMiddleware, generateToken} = require('./../jwt');



//Signup
router.post('/signup', async (req, res) => {  
    try{
    const data = req.body 

    // Create a new person document using Mongodb Model
    const newUser = new User(data);

    // Save the new user to the database
    const response = await newUser.save();
    console.log('data saved');

    // Generate a JWT token for the newly created person
    const payload = {
        id: response.id
    }
    console.log(JSON.stringify(payload));

    const token = generateToken(payload);
    console.log('Token is', token);

    res.status(200).json({response: response, token: token});

     } catch(err){
        console.log('error saving data', err);
        res.status(500).json({error: 'Internal server error'});
    }
});




// Login Route
router.post('/login', async(req,res) => {

    try{
        // Extract aadharCardNumber and password from request body
        const {aadharCardNumber, password} = req.body;

        // Find the user by aadharCardNumber
        const user = await User.findOne({aadharCardNumber : aadharCardNumber});

        // If user does not exist or password does not match, retur error
        if( !user || !(await user.comparePassword(password))){
            return res.status(401).json({error: 'Invalid username or password'});
        }
        // generate Token  
        const payload = {
            id: user.id,
        }
        const token = generateToken(payload);

        // return taoken as response
        res.json({token})
    }
    catch (err){
        console.log(err);
        res.status(500).json({error: 'Internal server error'});
    }
});



//Profile route
router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try{
        const userData = req.user;
        const userId = userData.id;
        const user = await User.findById(userId);

        res.status(200).json({user});
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal server error'});
    }
})



// To change the password
router.put('/profile/password', async (req, res)=>{
    try{
        const userId = req.user.id; // Extract the id from the token
        const {currentPassword, newPassword} = req.body; // Extract current and new passwords from request body

        // Find the user by userID
        const user = await User.findById(userId);


        // If password does not match with old pass, retur error
        if(!(await user.comparePassword(currentPassword))){
            return res.status(401).json({error: 'Invalid username or password'});
        }

        // Update the user's password
        user.password = newPassword;
        await user.save();

        console.log('pass changed');
        res.status(200).json({message : "Password updated"});

    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal server error'});
    }
})



module.exports = router;