export function formatUsername(name){
   return name;
}

export function getUserRole(role){
    if(role == "admin"){
        return "admin";
    }
    else {
        return "customer";
    }
} 