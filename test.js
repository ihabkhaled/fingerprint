var express = require("express");
var app = express();
app.use(express.json());

const ZKLib = require('./zklib')
let zkInstance = new ZKLib('192.168.1.201', 4370, 10000, 4370);

//This instance is for realtime
let zkInstance2 = new ZKLib('192.168.1.201', 4370, 10000, 4370);
var i = 1;

// get the attendance
app.get("/getAttendances", (req, res) => {
    try {
        let { startDate, endDate } = req.query;

        //Check if the date is empty
        if (!startDate || startDate == "") {
            res.json({ "error": "Start Date is empty" });
            res.end();
            throw exception;
        }
        //Check if the date is empty
        if (!endDate || endDate == "") {
            res.json({ "error": "End Date is empty" });
            res.end();
            throw exception;
        }

        //Check if the date string match --> YYYY-mm-ddTHH:MM:SS
        var matchStart = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\T(\d{2}):(\d{2}):(\d{2})$/);
        var matchEnd = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\T(\d{2}):(\d{2}):(\d{2})$/);
        //Check if matched the string
        if (!matchStart) {
            res.json({ "error": "Wrong Start Date Format" });
            res.end();
            throw exception;
        }
        //Check if matched the string
        if (!matchEnd) {
            res.json({ "error": "Wrong End Date Format" });
            res.end();
            throw exception;
        }

        //Convert them to a date
        startDate = new Date(startDate);
        endDate = new Date(endDate);

        //If conversion is wrong (wrong date for example : 33/11/2019)
        if (isNaN(startDate.getTime())) {
            res.json({ "error": "Wrong Start Date" });
            res.end();
            throw exception;
        }

        if (isNaN(endDate.getTime())) {
            res.json({ "error": "Wrong End Date" });
            res.end();
            throw exception;
        }

        //Run function now
        const test = async() => {
            console.log(i)
            i++;

            try {
                await zkInstance2.disconnect()
            } catch (e) {

            }

            try {
                await zkInstance.getSocketStatus()

                await zkInstance.createSocket()
            } catch (e) {

            }

            const attendances = await zkInstance.getAttendances('192.168.1.201', (percent, total) => {
                console.log("perc : " + percent);
                console.log("total : " + total);
                //this callbacks take params is the percent of data downloaded and total data need to download 
            })

            /* const info = await zkInstance.getInfo();
            const info2 = await zkInstance.getInfo2(); */

            let newUsers = [];
            for (let user of attendances.data) {
                if (new Date(user.recordTime) >= startDate && new Date(user.recordTime) <= endDate)
                    newUsers.push({ "deviceUserId": user.deviceUserId, "recordTime": new Date(user.recordTime) })
            }
            res.json({ attendances });
            // res.json({ info , info2 });

            await zkInstance.disconnect()

            try {
                getRealLogs();
            } catch (e) {

            }
            res.end();
        }
        test()
    } catch (e) {

    }
});


//Get the users in fingerprint device
app.get("/getAllUsers", (req, res) => {
    const test = async() => {

        try {
            await zkInstance2.disconnect()
        } catch (e) {

        }

        try {
            await zkInstance.getSocketStatus()

            await zkInstance.createSocket()
        } catch (e) {

        }

        const users = await zkInstance.getUsers()
        res.json({ users });

        await zkInstance.disconnect()

        try {
            getRealLogs();
        } catch (e) {

        }

        res.end();
    }

    test()
});

var getRealLogs = async() => {

    try {
        await zkInstance.disconnect()
    } catch (e) {

    }

    try {
        await zkInstance2.getSocketStatus()

        await zkInstance2.createSocket()
    } catch (e) {

    }

    zkInstance2.getRealTimeLogs((data) => {
            console.log(data)
        })

}
getRealLogs();

app.listen(8000);