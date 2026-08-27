//array 2d
//structure
//data type variableArray = 
// [
// []
// []
// ]

let arr2d = [
                [1,2,3,4],  //row
                [4,5,6,7]   //row
            ]

console.log(arr2d)
console.log(arr2d[0])
console.log(arr2d[1])

console.log(arr2d[0][0])
console.log(arr2d[1][1])


let liststudent = [
    ['john','jan','jack','jo','janny'],
    ['ream','lyhor','trea','sok'],
    ['virak','kimhong','samarita','heng'],
    ['kong','han','hok','han'],
    ['chea','chen','chom','chin']
]
for(i = 0; i < liststudent.length; i++){
    for(j = 0; j < liststudent[i].length; j++){
        console.log('liststudent = ' + liststudent[i]);
    }
}

console.log(liststudent[2][2])
console.log(liststudent[2][3])
console.log(liststudent[1][0])


liststudent.forEach((value,index)=>{
    console.log(index + " student : " +value)
})

