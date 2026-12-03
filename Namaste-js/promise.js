//creating promise - namaste JS season2

// const cart =["shoes","pants","kurta"];

// const promise = createOrder(cart) //orderid

// console.log(promise);

// promise.then(function(orderid){
//     console.log(orderid)

// })
// .catch(function(err){
//  console.log(err.message)
// })


// //Producer

// function createOrder(cart){
//  const pr = new Promise(function(resolve,reject){
//         //createOrder
//         //validateCart
//         //orderId
//         if(!validateCart(cart)){
//             const err = new Error("cart is not valid");
//             reject(err)
//         }

//         //logic for createOrder
//         const orderid ="77777";
//         if(orderid){
//             setTimeout(function(){
//                 resolve(orderid)
//             },5000)
//         }
//     })
//     return pr;
// }

// function validateCart(){
//     return false
// }




//promise chaining
const cart =["shoes","pants","kurta"];

createOrder(cart) 
.then(function(orderid){
    console.log(orderid);
    return orderid //always return promise and pass down further in promise chain

})
.then(function(orderid){
    return proceedtoPayment(orderid)
})
.then(function(paymentInfo){
    console.log(paymentInfo)

})
.catch(function(err){
 console.log(err.message)
})


//Producer

function createOrder(cart){
 const pr = new Promise(function(resolve,reject){
        //createOrder
        //validateCart
        //orderId
        if(!validateCart(cart)){
            const err = new Error("cart is not valid");
            reject(err)
        }

        //logic for createOrder
        const orderid ="77777";
        if(orderid){
            setTimeout(function(){
                resolve(orderid)
            },5000)
        }
    })
    return pr;
}

function proceedtoPayment(orderId){
    return new Promise(function(resolve,reject){
        console.log("Payment successfull!")

    })

}

function validateCart(){
    return true
}


//task
// Make use of promise chain with example async functions
// creatOrder, proceedToPayment, showOrderSummary, updateWallet