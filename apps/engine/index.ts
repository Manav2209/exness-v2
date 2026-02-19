import { createClient} from "redis";
/* 
PRICES = {
	"BTC": {
		"price": 1000000000,
		"decimal": 4
	}
}*/

const PRICES: Map<string , {price: number,decimal: number}> = new Map()

type priceUpdates = {
    asset: string,
    price:string ,
    decimal: number
}
async function main() {
    const Subscriber = createClient();
    Subscriber.connect();
    while(true){
    let lastId ='$'
    const res = await Subscriber.xRead([{
        key: 'TradesFromPoller',
        id: lastId,
    }],
    {
        BLOCK: 0 
    });
    
    if(!res) continue

    const messages = res[0]!.messages;

    for (const msg of messages){
    
        lastId = msg.id
        
        const priceUpdates: priceUpdates[] =JSON.parse( msg.message.priceUpdates)
        
        for(const p of priceUpdates){
            const price = p.price;
            const asset= p.asset;
            const decimal = p.decimal
            PRICES.set(asset , {
                price: Number(price) ,
                decimal: decimal
            })
        }
    }

}



}
main()