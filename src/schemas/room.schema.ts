import type { Timestamp,FieldValue } from "firebase/firestore";


export type RoomType="private" | "group"

//interfaz para el chat 
export interface Room{

id:string
type:RoomType
participants:string[]
createdAt:Timestamp | FieldValue

lastMessage:LastMessage | null


}

export interface LastMessage {
    text?: string
    senderId: string
    timestamp: Timestamp | FieldValue
    fileUrl?: string
    fileName?: string
    fileType?: string
}

// Interface para Mensaje
export interface Message {
    id: string
    text?: string
    senderId: string
    timestamp: Timestamp | FieldValue
    fileUrl?: string
    fileName?: string
    fileType?: string
}