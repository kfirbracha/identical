/**
 * Responds to any HTTP request.
 *
 * @param {!express:Request} req HTTP request context.
 * @param {!express:Response} res HTTP response context.
 */
const xlsx = require('xlsx');
var busboyMain = require('busboy');
var moment = require('moment-timezone');
var axios = require('axios');

exports.excelConverter = async (req, res) => {
  try {
    const data = await parseMultipartFormData(
      req.rawBody,
      req.headers['content-type']
    );
    const workbook = xlsx.read(data, { type: 'buffer' });
    const jsonRows = xlsx.utils.sheet_to_json(
      workbook.Sheets[workbook.SheetNames[0]]
    );

    // Process sequentially and await the result
    const response = await loopAndUpdatePL(jsonRows);
    console.log('RESPONSE FROM LOOP', response);

    res.status(200).send(response);
  } catch (error) {
    console.error('Error in excelConverter:', error);
    res.status(500).send({
      success: false,
      error: error.message,
    });
  }
};

const parseMultipartFormData = async (rawBody, headers) => {
  return new Promise((resolve, reject) => {
    const buffers = [];
    const busboy = busboyMain({
      headers: { 'content-type': headers },
    });

    busboy.on('file', (fieldname, file, filename, encoding, mimetype) => {
      file.on('data', (data) => {
        buffers.push(data);
      });
      file.on('end', () => {
        resolve(Buffer.concat(buffers));
      });
    });

    busboy.on('error', (error) => reject(error));
    busboy.end(rawBody);
  });
};

const loopAndUpdatePL = async (jsonArr) => {
  const arr = jsonArr.slice(1);
  const date = moment().tz('Asia/Jerusalem').format('YYYY-MM-DD HH:mm:ss');

  // Parse all orders first
  const orders = arr
    .map((a) => {
      if (a['__EMPTY_1'] === undefined) {
        return null;
      }

      let type;
      if (a['__EMPTY_2'] !== undefined) {
        if (a['__EMPTY_2'].toString().includes('חשבונית')) {
          type = 1;
        } else if (a['__EMPTY_2'].toString().includes('משלוח')) {
          type = 3;
        } else {
          type = undefined;
        }
      } else {
        type = undefined;
      }

      if (type === undefined) {
        return null;
      }

      return {
        plNumber: a['__EMPTY_3'],
        rec: a['__EMPTY_5'],
        sum: a['__EMPTY_4'],
        type,
        date,
      };
    })
    .filter((order) => order !== null);

  console.log(`Processing ${orders.length} valid orders sequentially...`);

  const results = [];

  // Process orders ONE BY ONE
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    console.log(
      `Processing order ${i + 1}/${orders.length}: ${order.plNumber}`
    );

    try {
      // Query PowerLink for the order
      const queryResponse = await axios.post(
        'https://api.powerlink.co.il/api/query',
        {
          objecttype: 13,
          query: `(crmordernumber = ${order.plNumber})`,
        },
        {
          headers: {
            tokenId: 'd0a18414-6e78-41ce-a8d1-07b0f6f779d7',
          },
          timeout: 10000, // 10 second timeout
        }
      );

      if (queryResponse.data.data.Data.length === 0) {
        console.log(`Order ${order.plNumber} not found in PowerLink`);
        results.push(`NOT FOUND: ${order.plNumber}`);
        continue;
      }

      const crmOrderId = queryResponse.data.data.Data[0].crmorderid;
      console.log('FOUND order:', crmOrderId);

      // Update the order in PowerLink
      const updateBody = {
        pcfsystemfield472: order.rec,
        pcfsystemfield474: order.sum,
        pcfsystemfield412: order.type,
        pcfsystemfield476: order.date,
      };

      const updateResponse = await axios.put(
        `https://api.powerlink.co.il/api/record/CrmOrder/${crmOrderId}`,
        updateBody,
        {
          headers: {
            tokenId: 'd0a18414-6e78-41ce-a8d1-07b0f6f779d7',
          },
          timeout: 10000, // 10 second timeout
        }
      );

      console.log('SUCCESS ORDER:', updateResponse.data);
      results.push(`SUCCESS: ${order.plNumber} - ${order.rec}`);
    } catch (error) {
      console.error(`FAIL ORDER ${order.plNumber}:`, error.message);
      results.push(`FAIL: ${order.plNumber} - ${error.message}`);
    }

    // Small delay between requests to be gentle on the API
    if (i < orders.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 100)); // 100ms delay
    }
  }

  console.log(`Completed processing ${orders.length} orders`);
  return results;
};




