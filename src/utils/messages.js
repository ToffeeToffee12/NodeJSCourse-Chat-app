const generateMessage = (username,text) => {
    return{
        username,
        text,
        createdAt: new Date().getTime()
    }
}
const generateLocation = (username , location) => {
    const {latitude, longitude} = location
    console.log(location)
    return{
        username, 
        locationURL:`https://google.com/maps?q=${latitude},${longitude} `,
        createdAt: new Date().getTime(),
        
    }
}
module.exports = {
    generateMessage,
    generateLocation
}