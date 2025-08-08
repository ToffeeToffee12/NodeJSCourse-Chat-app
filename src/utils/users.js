const users = []

// addUser

const addUser = ({ id, username, room}) => {

    username = username.trim().toLowerCase()
    room = room.trim().toLowerCase()

    // validate

    if (!username || !room){
        return {
            error:'Username and room are required!'
        }
    }

    // Check for existing user
    const existingUser = users.find((user) => {
        return user.room === room && user.username === username 
    })

    // Validate username
    if(existingUser){
        return {
            error: "Username is in use!"
        }
    }

    // Store User
    const user = {id, username, room}
    users.push(user)
    return { user }
}


// removeUser

const removeUser = (id) =>{
    const index = users.findIndex((user) => user.id === id
    )

    if(index !== -1){
        return users.splice(index, 1)[0]
    }
    
}

// getUser
const getUser = (id) => {
    const index = users.findIndex((user)=> user.id === id)
    if(index !== -1){
        return users[index]
    }
    return undefined
}



const getUsersInRoom = (room) => {
    const userInRoom  = users.filter((user) =>  user.room === room)
     return userInRoom
}




module.exports = {getUsersInRoom, getUser, removeUser,addUser}