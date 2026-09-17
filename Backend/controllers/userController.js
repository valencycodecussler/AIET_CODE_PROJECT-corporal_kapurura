import {User} from "../src/Models/usersmodels.js";
const registerUser = async(req,res)=>{
    try {
        const {username, email, password}= req.body;
        //Basic Validation
        if(!username||!email||password){
            return res.status(400).json({message:"All fields are required!"})
        }        
        //Check if a user already exists
        const exisitng = await User.findone({
            email:email.to.LowerCase()});
            if(exisiting){
                return res.status(400).json({message:"User already exists!"})
            }

            //Create User
            const user = await User.create({
                username,
                email:email.to.LowerCase(),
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
export{

    registerUser
};