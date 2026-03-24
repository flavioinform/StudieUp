import { useFirestore, useFirestoreCollectionData, useStorage, useUser } from "reactfire"
import { getDownloadURL, ref, uploadBytes } from "firebase/storage"
import { addDoc, collection, deleteDoc, doc, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore"
import type { LastMessage, Message } from "@/schemas/room.schema"

export const useMessageActions = (roomId: string) => {
    const { data: user } = useUser()
    const db = useFirestore()
    const storage = useStorage()

    const messageRef = collection(db, "rooms", roomId, "messages")
    const messageQuery = query(messageRef, orderBy("timestamp", "asc"))

    const { data: messages } = useFirestoreCollectionData(messageQuery, {
        suspense: true,
        idField: "id"
    })

    const sendMessage = async (text?: string, file?: File) => {
        if (!user) throw new Error("no existe el usuario ")
        if (!text && !file) return

        let fileData = {}
        if (file) {
            const fileRef = ref(storage, `rooms/${roomId}/${Date.now()}_${file.name}`)
            const uploadResult = await uploadBytes(fileRef, file)
            const fileUrl = await getDownloadURL(uploadResult.ref)
            
            fileData = {
                fileUrl,
                fileName: file.name,
                fileType: file.type
            }
        }

        const timestamp = serverTimestamp()

        const messageData: Omit<Message, "id"> = {
            ...(text ? { text: text.trim() } : {}),
            senderId: user.uid,
            timestamp,
            ...fileData
        }

        const lastMessageRef = doc(db, "rooms", roomId)

        const lastMessages: LastMessage = {
            senderId: user.uid,
            ...(text ? { text: text.trim() } : { text: file ? (file.type.startsWith("image/") ? "📷 Imagen" : "📎 Archivo") : "" }),
            timestamp,
            ...fileData
        }

        await Promise.all([
            addDoc(messageRef, messageData),
            updateDoc(lastMessageRef, { lastMessages })
        ])
    }

    const deleteMessage = async (messageId: string) => {
        const messageDoc = doc(db, "rooms", roomId, "messages", messageId)
        await deleteDoc(messageDoc)
    }

    return {
        messages: messages as Message[], sendMessage, deleteMessage
    }
}