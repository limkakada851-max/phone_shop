//array:
// 1.array 1d
// 2.array 2d

let arr = ["Hello World",100,true,null]
//if you want to print value must be access by index
//let arr = [0,1,2,3]
console.log(typeof(arr))
console.log(arr[0])
console.log(arr[1])
console.log(arr[2])
console.log(arr[3])



let arr1d = ["iphone","Laptop","monitor","keyboard","mouse wireless"]

console.log(arr1d)
for(var i = 0; i < arr1d.length; i++){
    console.log(arr1d[i])
}


arr1d.forEach((value,index)=>{
    console.log("Element : " + value + " index : " + index)
})
for(var i = 0; i < arr1d.length; i++){
    document.write(

    `
    <ul>
        <li>${arr1d[i]}</li>
    </ul>
    `
)

}
