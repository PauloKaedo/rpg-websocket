import { WebSocketServer } from "ws";

const PORT = process.env.PORT  || 8081;

const connections = new Map();

const websocketServer = new WebSocketServer({port: PORT})
console.log("Websocket Server running on port: ", PORT)

websocketServer.on("connection", (ws) => {
    console.log("New connection on server...")

    ws.on("message", (data) => {
        const message = JSON.parse(data.toString());
        
        if(message.type === "register") {
            const player = message.sender;
            connections.set(player, ws);
            console.log(`Player registred: ${player}`)
            return;
        }

        if(message.type === "send_to") {
            const target = message.target;
            const targetSocket = connections.get(target)
            if(!targetSocket){
                console.log(`Target ${target} not found`);
                return;
            }

            targetSocket.send(JSON.stringify(message.payload))
            console.log(`${message.sender} sent a message to ${message.target}`)
            return;                
        }

        if (message.type === "broadcast") {
            for(const [player, socket] of connections) {
                socket.send(JSON.stringify(message.payload))
            }
            console.log("Broadcasting message for all players")
            return;
        }

    })

    ws.on("close", ()=> {
        for(const [player, socket] of connections) {
            if (socket === ws){
                connections.delete(player)
                console.log(`Player disconected: ${player}`)
            }
        }
    })
})