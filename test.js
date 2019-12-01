var express = require("express");
var app = express();
app.use(express.json());
var i = 1;

//create a server object:

app.get("/", (req, res) => {

    const ZKLib = require('node-zklib')
    const test = async () => {
        console.log(i)
        i++;


        let zkInstance = new ZKLib('156.214.206.198', 4370, 10000, 4370);
        try {
            await zkInstance.getSocketStatus()

            await zkInstance.createSocket()
        } catch (e) {
            if (e.code === 'EADDRINUSE') {
                // console.// log('eeee', e)
            }
        }


        const users = await zkInstance.getUsers()

        const attendances = await zkInstance.getAttendances('156.214.206.198', (percent, total) => {
            // this callbacks take params is the percent of data downloaded and total data need to download 
        })
        res.json({ message: "attendances", attendances });
        // console.// log('check attendances', attendances)

        // res.write('check users', JSON.stringify(users));
        // console.// log('check users', users)
        await zkInstance.disconnect()
        zkInstance.getRealTimeLogs((data) => {
            // do something when some checkin 
            // console.// log(data)
            // res.write(JSON.stringify(data));
        })
        res.end();
    }

    test() //end the response
});

app.listen(25990);