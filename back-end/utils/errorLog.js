// back-end/utils/errorLog.js
function makeErrorLog(req, code, error, debuginfo = '') {
    const now = new Date();
    
    const options = { timeZone: 'Europe/Athens', hour12: false };
    const parts = new Intl.DateTimeFormat('en-GB', {
        ...options,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
    }).formatToParts(now);

    const getPart = (type) => parts.find(p => p.type === type).value;

    // final format: YYYY-MM-DD hh:mm
    const timeref = `${getPart('year')}-${getPart('month')}-${getPart('day')} ${getPart('hour')}:${getPart('minute')}`;

    return {
        call: req.originalUrl,
        timeref: timeref,
        originator: req.ip,
        return_code: code,
        error,
        debuginfo,
    };
}

module.exports = { makeErrorLog };
