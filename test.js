var express = require("express");
var app = express();
app.use(express.json());

const ZKLib = require('./zklib')
let zkInstance = new ZKLib('192.168.1.201', 4370, 10000, 4370);

//This instance is for realtime
let zkInstance2 = new ZKLib('192.168.1.201', 4370, 10000, 4370);
var i = 1;

// get the attendance route
// http://localhost:8000/getAttendances/?startDate=2019-11-27T13:30:22&endDate=2019-12-04T13:30:22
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

        //Regular expression to check if the date string match --> YYYY-mm-ddTHH:MM:SS
        var matchStart = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\T(\d{2}):(\d{2}):(\d{2})$/);
        var matchEnd = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\T(\d{2}):(\d{2}):(\d{2})$/);

        //Regular expression to check if the date string match --> YYYY-mm-dd HH:MM:SS
        /*var matchStart = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\ (\d{2}):(\d{2}):(\d{2})$/);
          var matchEnd = startDate.match(/^(\d{4})\-(\d{2})\-(\d{2})\ (\d{2}):(\d{2}):(\d{2})$/); */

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

        //Convert them to a date type, so we can compare between them
        startDate = new Date(startDate);
        endDate = new Date(endDate);

        //If conversion is wrong (wrong date for example : 33/11/2019)
        if (isNaN(startDate.getTime())) {
            res.json({ "error": "Wrong Start Date" });
            res.end();
            throw exception;
        }

        //If conversion is wrong (wrong date for example : 33/11/2019)
        if (isNaN(endDate.getTime())) {
            res.json({ "error": "Wrong End Date" });
            res.end();
            throw exception;
        }

        //After all the validations if they are ok then we will proceed to get the data

        //Run function now
        const test = async() => {
            console.log(i)
            i++;

            try {
                //disconnect if there is zkInstance2 (Realtime instance)
                //We should disconnect to initialize the instance to get the data
                await zkInstance2.disconnect()
            } catch (e) {

            }

            //Create socket
            try {
                await zkInstance.getSocketStatus()

                await zkInstance.createSocket()
            } catch (e) {

            }

            const attendances = await zkInstance.getAttendances('192.168.1.201', (percent, total) => {
                //this callbacks take params is the percent of data downloaded and total data need to download 
            })

            //
            let newUsers = [];
            for (let user of attendances.data) {
                //Exclude the out of range date
                //Include the data in the date range we entered
                if (new Date(user.recordTime) >= startDate && new Date(user.recordTime) <= endDate)
                    newUsers.push({ "deviceUserId": user.deviceUserId, "recordTime": new Date(user.recordTime) })
            }
            //If there is no data found
            if (newUsers.length <= 0) {
                res.json({ "Error": "No data found." });
            } else { //if there is data found, show it
                res.json({ newUsers });
            }

            //Disconnect this instance
            await zkInstance.disconnect()

            try {
                //reintialize the realtime again
                getRealLogs();
            } catch (e) {

            }
            res.end();
        }
        test()
    } catch (e) {

    }
});


//Get the users route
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

        //get all users in this instance
        const users = await zkInstance.getUsers()
        let newUsers = [];
        //loop on users data came from the device
        for (let user of users.data) {
            //This could be dynamic , this filters the user above the id X
            //For example if we have 5000 users
            // This will exclude users ID less than 2000
            //push the data into new array
            if (user.uid > 2000)
                newUsers.push({ "uid": user.uid, "name": user.name })
        }
        //If there is no data found
        if (newUsers.length <= 0) {
            res.json({ "Error": "No data found." });
        } else { //if there is data found, show it
            res.json({ newUsers });
        }

        await zkInstance.disconnect()

        //reintialize the realtime again
        try {
            getRealLogs();
        } catch (e) {

        }

        res.end();
    }

    test()
});

//realtime function
var getRealLogs = async() => {

    try {
        //disconnect the normal instance (get data) if exists
        await zkInstance.disconnect()
    } catch (e) {

    }

    //connect
    try {
        await zkInstance2.getSocketStatus()

        await zkInstance2.createSocket()
    } catch (e) {

    }

    //log the data
    zkInstance2.getRealTimeLogs((data) => {
        console.log(data)
    })

}
getRealLogs();

//server port
//http://localhost:8000
app.listen(8000);