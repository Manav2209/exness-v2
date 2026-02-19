import {  createClient } from "redis"

const redis = createClient()
const liveData:{
    asset:string ,
    price:number,
    decimal:number
}[]=[];

async function main() {
    console.log("Poller service started");
    redis.connect()

    const WS_URL=`wss://ws.backpack.exchange/`;

    const ws = new WebSocket(WS_URL);
    ws.onopen = () => {
        console.log("Subscribe to stream");
        ws.send(JSON.stringify({
                method:"SUBSCRIBE",
                params:[ "bookTicker.SOL_USDC_PERP", "bookTicker.BTC_USDC_PERP", "bookTicker.ETH_USDC_PERP"]
        }));
        pushTrades()
    }

    ws.onmessage =(event) => {
        const msg = JSON.parse(event.data);
        console.log(msg)

        let price = msg.data.a;
        let decimal:number;
        price = price.replace('.', '');
        decimal =msg.data.a.split('.')[1].length;

        const trade={
            asset:msg.data.s,
            price:price,
            decimal
        }

        const existingEntry=liveData.find(d=>d.asset===trade.asset);

        if(existingEntry){
                existingEntry.price=trade.price;
                existingEntry.decimal=trade.decimal;
        } 
        else liveData.push(trade)

    }

    ws.onclose=()=>{
        console.log("Disconnected from backpack")
    }

}


function pushTrades() {
    setInterval(async () => {
        const id = await redis.xAdd(
            "TradesFromPoller", 
            "*",                
            { priceUpdates: JSON.stringify(liveData) } 
        );

    }, 100)
}

main();
