// back-end/utils/errorLog.js
function makeErrorLog(req, code, error, debuginfo = '') {
    return {
        call: `${req.protocol}://${req.get('host')}${req.originalUrl}`,
        timeref: new Date().toISOString().slice(0, 16).replace('T', ' '), // "YYYY-MM-DD hh:mm"
        originator: req.ip,
        return_code: code,
        error,
        debuginfo,
    };
}

module.exports = { makeErrorLog };
