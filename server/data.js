// function generateLiveData() {
//     const now = new Date();
//     const TRANSPORT_CURRENT = +(Math.random() * (7 - 3) + 3).toFixed(2);
//     const RETURN_CURRENT = +(Math.random() * 5).toFixed(2);

//     return {
//         DATE_TIME: now.toISOString().slice(0, 19).replace('T', ' '),
//         TRANSPORT_CURRENT,
//         RETURN_CURRENT,
//     };
// }


function generateLiveData() {
    const now = new Date();
    const istDate = new Date(now.getTime() + 5.5 * 60 * 60 * 1000); // Add 5.5 hours
    //DATE_TIME: now.toISOString().slice(0, 19).replace('T', ' '),
    const minutes = now.getMinutes();

    // Check if the current minute is a multiple of 5
    const isSpecialTime = minutes % 2 === 0;

    let TRANSPORT_CURRENT;

    if (isSpecialTime) {
        // Generate value below 5 or above 6
        TRANSPORT_CURRENT =
            Math.random() > 0.5
                ? +(Math.random() * (3.99 - 3) + 3).toFixed(2) // Below 5
                : +(Math.random() * (7 - 6.01) + 6.01).toFixed(2); // Above 6
    } else {
        // Generate value between 5 and 6
        TRANSPORT_CURRENT = +(Math.random() * (6 - 5) + 5).toFixed(2);
    }

    const RETURN_CURRENT = +(Math.random() * 5).toFixed(2);

    return {
        DATE_TIME: istDate.toISOString().slice(0, 19).replace('T', ' '),
        TRANSPORT_CURRENT,
        RETURN_CURRENT,
    };
}


module.exports = { generateLiveData };
