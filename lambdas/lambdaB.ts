import { SQSHandler } from "aws-lambda";

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const recordBody = JSON.parse(record.body); // Lambda destination record
    const snsRecord = recordBody.requestPayload.Records[0].Sns; // original SNS event lambdaA received
    const failedEvent = JSON.parse(snsRecord.Message);
    console.log("Failed event: ", JSON.stringify(failedEvent));
    console.log("Attributes: ", JSON.stringify(snsRecord.MessageAttributes));
    console.log("Error: ", recordBody.responsePayload?.errorMessage);
  }
};
