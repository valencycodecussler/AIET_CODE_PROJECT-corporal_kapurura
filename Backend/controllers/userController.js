import {User} from "../src/Models/usersmodels.js";

const registerUser = async(req,res)=>{
    try {
        const {username, email, password}= req.body;
        //Basic Validation
        if(!username||!email||!password){
            return res.status(400).json({message:"All fields are required!"})
        }        
        //Check if a user already exists
        const existing = await User.findOne({
            email:email.toLowerCase()});
            if(existing){
                return res.status(400).json({message:"User already exists!"})
            }

            //Create User
            const user = await User.create({
                username,
                email:email.toLowerCase(),
                password,
            })
            res.status(201).json({
                message:"User registered successfully",
                user:{id:user.id, email:user.email,username:user.username}
            });


    } catch (error) {
        res.status(500).json({message:"Internal server error:",error:error.message});                             
        }
};

const loginUser = async(req,res)=>{
    try{
        //check if the user exists
        const {email,password}= req.body;
        const user = await User.findOne({email:email.toLowerCase()});
        if(!user){
            return res.status(400).json({message:"User does not exist!"})
        }

        //compare the password
        const isMatch = await user.comparePassword(password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid credentials!"})
        }

        res.status(200).json({
            message:"User logged in successfully",
            user:{id:user.id, email:user.email,username:user.username}
        });

    } catch (error) {
        res.status(500).json({message:"Internal server error:",error:error.message});                             
    }
}

export{

    registerUser,
    loginUser
};