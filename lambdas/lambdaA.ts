/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType, EventType } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const message: Event = JSON.parse(record.Sns.Message);
    const attributes = record.Sns.MessageAttributes;
    const venueType = attributes.venue_type.Value as VenueType;
    const eventType = attributes.event_type.Value as EventType;

    // Sport can't be held in a theatre
    if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error(`Invalid event ${message.id}: Sport event in a Theatre venue`);
    }

    const item: DBEventItem = {
      ...message, //all properties of message data
      venueType,
      eventType,
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
  }
};