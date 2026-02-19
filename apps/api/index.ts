import express, { request } from "express";
import { createClient} from "redis"
import { redisManager } from "./redisManager";

const redis = createClient();
redis.connect()
const app = express();
app.use(express.json());

function generateRandomId() {
    return Math.random.toString()
}

/* {
	asset: "BTC",
	type: "long" | "short",
	margin: 50000, // decimal is 2, so this means 500$
	leverage: 10, // so the user is trying to buy $5000 of exposure
	slippage: 100, // in bips, so this means 1%	
}*/
app.post("/api/v1/trade/create" , async (req ,res) => {
    const {asset , type , margin, leverage , userId ,  slippage} = req.body;

    const requestId = generateRandomId()
    // check the body send 400
    const trade = JSON.stringify({
        asset ,
        type,
        margin,
        leverage,
        slippage,
        userId , 
        requestId
    })
    
    const MessageToSend = await redis.xAdd("backendToEngine" , "*" ,{
        trade: trade
    });

    const response = await redisManager.waitForMessage(requestId);
    console.log(response)
    return res.status(200).json(response)

})


app.post("/api/v1/trade/close" , (req ,res) => {
    

})


app.get("/api/v1/balance" , (req , res) => {

})

app.get("/api/v1/supportedAssets" , (req ,res) => {

})