import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new Schema(
    {
        username:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            minLength:1,
            maxLength:30
        },

        password:{
            type: String,
            required:true,
            minLength:6,
            maxLength:50
        },

        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true
        }
        
    },
    {
        timestamps:true
    }
)

//before saving any password, we need to hash it.
//pre-save hook to hash the password before saving it to the database
//if the password is not modified, we don't need to hash it again.
userSchema.pre("save", async function(){
    if(!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password,salt);
});

//compare password method to compare the hashed password with the plain text password
userSchema.methods.comparePassword = async function(enteredPassword){
    return await bcrypt.compare(enteredPassword,this.password);
};


export const User = mongoose.model("User", userSchema)