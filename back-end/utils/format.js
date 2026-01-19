// utils/format.js
exports.sendFormattedResponse = (res, data, format, fields) => {
    // when format is 'csv', convert data to CSV
    if (format === 'csv') {
        const header = fields.join(',');
        const lines = data.map(row => 
            fields.map(field => {
                const val = row[field] === null || row[field] === undefined ? "" : String(row[field]);
                // we make sure to escape commas in values, by wrapping them in quotes
                return val.includes(',') ? `"${val}"` : val;
            }).join(',')
        );
        
        const csvContent = [header, ...lines].join('\n');
        
        res.type('text/csv; charset=utf-8'); // UTF-8 encoding required 
        return res.send(csvContent);
    }

    // By default, return JSON
    return res.json(data);
};