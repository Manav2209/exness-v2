import {createClient, type RedisClientType} from "redis"

export class redisManager {
    private redisClient: RedisClientType;
    private callbacks: Record<string, (data: any) => void> = {};

    constructor() {
        this.redisClient = createClient({ url: "redis://localhost:6379" });
    }

    async connect() {
        await this.redisClient.connect();
        this.runLoop();
    }

    private async runLoop() {
        while (true) {
            try {
                const data = await this.redisClient.xRead(
                {
                    key: "responseFromBackend",
                    id: "$",
                },
                {
                    BLOCK: 0,
                    COUNT: 1,
                }
                );
        
                if (!data) continue;
                for (const stream of data) {
                for (const msg of stream.messages) {
                    if (msg.message.response) {
                    try {
                        const parsed = JSON.parse(msg.message.response);
                        console.log(parsed,"this is parsed data")
                        if(parsed.openTrade){
                        const id = parsed.requestId as string;
                        console.log("i am doing open")
                        if (this.callbacks[id]) {
                            this.callbacks[id]!(parsed); 
                            delete this.callbacks[id];  
                        }
                        }
                        else if(parsed.closedTrade){
                        const id = parsed.closedTrade.id as string;
                        if (this.callbacks[id]) {
                            this.callbacks[id]!(parsed); 
                            delete this.callbacks[id];  
                        }
                        } 
                        else if(parsed.userBalance){
                        const id = parsed.userId as string;
                        if (this.callbacks[id]) {
                            this.callbacks[id]!(parsed); 
                            delete this.callbacks[id];  
                        }
                        }
                        else if(parsed){
                        console.log(parsed,"this is formatted balance")
                        const id = parsed.userId as string;
                        if (this.callbacks[id]) {
                            this.callbacks[id]!(parsed); 
                            delete this.callbacks[id];  
                        }
                        }
                    }
                    catch (err) {
                        console.error("Failed to parse response:", err);
                    }
                    }
                }
                }
            } catch (err) {
                console.error("Error in runLoop:", err);
                await new Promise(res => setTimeout(res, 1000)); 
            }
            }
        }
        

    waitForMessage(requestId : string) : Promise<any>{
        return new Promise((resolve , reject) => {
            this.callbacks[requestId] = resolve;
            setTimeout(()=>{
                reject("Timeout")
            },5000)
        })
    }
    
}