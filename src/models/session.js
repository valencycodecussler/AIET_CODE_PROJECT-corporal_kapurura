const {DataTypes} = require ('sequelize');

module.exports = (sequelize)=> sequelize.define('Session',{
    sid:{
        type:DataTypes.STRING(36),
        primaryKey:true
    },
    userId:{
        type:DataTypes.INTEGER,
        allowNull:true//guests can have sessions too
    },
    expires:{
        type:DataTypes.DATE,
        allowNull:false
    },
    data:{
        type:DataTypes.TEXT,
        allowNull:true
    }
},{
    tableName:'sessions',
    timestamps:false,
    indexes:[
        {fields:['expires']}, //speeds up the cleanup query
        {fields:['userId']}
    ]
});

/* NOTES
the connect-session sequelize  library plugs directly into my existing sequelize instance and creates the table for me.
sid - the session ID from the cookie.Primary Key
userId - custom field, not part of the default library schema.Useful so you can do Session.findAll({where:{userId}}) to list a user's active sessions, or force-logout a user.Optional but recommended for an e-commerce app.
expires - DATE the store uses for TTL.
data- JSON-serialized session payload(my req.session.user,cart, cart hints, flash messages, etc)
*/