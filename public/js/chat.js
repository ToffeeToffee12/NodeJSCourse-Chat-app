

 const socket = io()

const $messageForm = document.querySelector('#message-form')
const $messageFormInput = $messageForm.querySelector('#inputField')
const $messageFormButton = document.querySelector('#btn')



const $sendLocationButton = document.querySelector('#send-location')
const $messages = document.querySelector('#messages')

const messageTemplate = document.querySelector('#message-template').innerHTML
const locationTemplate = document.querySelector('#location-template').innerHTML
const sidebarTemplate = document.querySelector('#sidebar-template').innerHTML

const {username, room} = Qs.parse(location.search, { ignoreQueryPrefix : true})


const autoscroll = () => {
    const $newMessage = $messages.lastElementChild

    const newMessageStyles = getComputedStyle($newMessage)
    const newMessageMargin = parseInt(newMessageStyles.marginBottom)
    const newMessageHeight =$newMessage.offsetHeight + newMessageMargin

    const visibleHeight = $messages.offsetHeight

    const containerHeight = $messages.scrollHeight

    const scrollOffset = $messages.scrollTop + visibleHeight

    if(containerHeight - newMessageHeight <= scrollOffset){
        $messages.scrollTop = $messages.scrollHeight
    }
}

 // SEND LOCATION //
    $sendLocationButton.addEventListener('click', (e) => {
        e.preventDefault()
        $sendLocationButton.setAttribute('disabled','disabled')
        if(!navigator.geolocation){
            return alert('Geolocation is not supported!')
        }
        const coordinates = {}
        navigator.geolocation.getCurrentPosition((position)=>{
            const {latitude , longitude } = position.coords
            socket.emit('sendPosition', {latitude , longitude}, () => {
                console.log('location received!')
                $sendLocationButton.removeAttribute('disabled')
            })
        })
    })

    socket.on('send-location', (location) => {
       console.log(location)
        
        const html = Mustache.render(locationTemplate, {username:location.username, location:location.locationURL, createdAt:moment(location.createdAt).format('h:mm a')})
        $messages.insertAdjacentHTML('beforeend', html)
        autoscroll()
    })

// SEND MESSAGE //

    $messageFormButton.addEventListener('click', (e) => {
        e.preventDefault()
        
    if(!$messageFormInput.value.trim()){
         $messageFormButton.removeAttribute('disabled')
            $messageFormInput.value = ''
            $messageFormInput.focus()
        return 
        
    }
        $messageFormButton.setAttribute('disabled', 'disabled')

        socket.emit('deliver', $messageFormInput.value, (error) => {
            $messageFormButton.removeAttribute('disabled')
            $messageFormInput.value = ''
            $messageFormInput.focus()
            if (error){
                console.log(error)
            }
        })
    })
       socket.on('message', (message) => {
      
        const html = Mustache.render(messageTemplate, { 
            username: message.username,
             message: message.text,
             createdAt : moment(message.createdAt).format('h:mm a') + ":"})
        $messages.insertAdjacentHTML('beforeend', html)
        autoscroll()
    })

socket.emit('join', {username, room}, (error) =>{
    if(error){
        alert(error)
        location.href = '/'
    }
})

socket.on('roomData', ({room , users}) => {
    const html = Mustache.render(sidebarTemplate, {
        room,
        users
    })
   document.querySelector('#sidebar').innerHTML = html
})

// GUIDELINES
