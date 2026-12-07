// fun1()
function fun1 (){
   
fun2()
 console.log("fun1 running.....");
    
}
function fun2() {

      fun3()
            console.log("fun2 running.....");
}
function fun3() {
      console.log("fun3 running.....");

}


function heool(n) {
    if(n === 0) return
    heool(n-1)
    console.log(`heool ${n}`);
    
}
heool(5)