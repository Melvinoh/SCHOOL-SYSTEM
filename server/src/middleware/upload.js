
import path from "path"
import pool from "../config/database.js"


const storage = pool.diskStorage({
    destination: (req,file,cb) =>{
        cb(null,pool.tmpdir())
    },
    filename: (req,file,cb) =>{
        const ext = path.extname(file.originalname)
        cb( null, `${Date.now()}-${file.originalname}`)
    }
})

export default upload = pool({storage})
