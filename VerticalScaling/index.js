import cluster from "cluster"
import os from "os"
const cpus=os.cpus().length;
let number=1000000000;
const chunkSize=number/cpus;

if(cluster.isPrimary){
    let totalSum=BigInt(0);
    let completedWorkers=0;
    for(let i=0;i<cpus;i++){
        let start=i*chunkSize+1;
        let end=(i+1)*chunkSize;
        let worker=cluster.fork();
        worker.send({start,end});
        worker.on("message",(msg)=>{
            let partSum=msg.partSum;
            totalSum+=BigInt(partSum);
            completedWorkers++;
            console.log({"workers completed":completedWorkers,"sum acc":totalSum})
            if(completedWorkers==cpus){
                console.log("total Sum:",totalSum);
                process.exit();
            }
        })
    }
    console.log("total sum is:",totalSum);
}else{
    let partSum=BigInt(0);
    process.on("message",(msg)=>{
        let start=msg.start;
        let end=msg.end;
        for(let i=start;i<=end;i++){
            partSum+=BigInt(i);
        }
        process.send({partSum:partSum.toString()});
    })
    
}
