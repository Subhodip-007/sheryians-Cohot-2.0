// fun1()
// function fun1 (){
   
// fun2()
//  console.log("fun1 running.....");
    
// }
// function fun2() {

//       fun3()
//             console.log("fun2 running.....");
// }
// function fun3() {
//       console.log("fun3 running.....");

// }


// function heool(n) {
//     if(n === 0) return
//     heool(n-1)
//     console.log(`heool ${n}`);
    
// }
// heool(5)

// function fibo (n){
//       if(n == 0 || n == 1) return n
//       return fibo(n-1) + fibo(n-2);
// }
// console.log(fibo(10
      
// ));

// function revNumber (n,store=0){
//       if(n == 0) return store;
//       let lastDigit = n % 10 ;
//       return revNumber(Math.floor(n/10),(store * 10) + lastDigit)

// }

// console.log(revNumber(123));
function revNumber (n){
      if(n === 0) return 0
      let lastDigit = n % 10 ;
      return lastDigit*10 + revNumber(Math.floor(n/10))

}

console.log(revNumber(123));