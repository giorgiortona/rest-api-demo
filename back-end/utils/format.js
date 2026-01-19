// back-end/utils/format.js
exports.sendFormattedResponse = (res, data, format, fields) => {
    // If CSV is requested
    if (format === 'csv') {
        const header = fields.join(','); // providerName,pointid,lon,lat,status,cap
        
        const lines = data.map(row => {
            return fields.map(field => {

                const val = row[field];
                const finalVal = (val === null || val === undefined) ? "" : String(val);
                // If the value contains a comma, wrap it in quotes
                return finalVal.includes(',') ? `"${finalVal}"` : finalVal;
            }).join(',');
        });

        const csvContent = [header, ...lines].join('\n');
        
        res.type('text/csv; charset=utf-8');
        return res.send(csvContent);
    }

    // By default, return JSON
    return res.json(data);
};