import type { Message } from "@/schemas/room.schema";
import { Download, File as FileIcon, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { useUser } from "reactfire";
import FriendEmail from "./friend-email";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Props {
    message: Message;
    onDelete?: (messageId: string) => void;
}

const MessageChat = ({ message, onDelete }: Props) => {
    const { data: user } = useUser();

    const isMine = user?.uid === message.senderId;
    const isImage = message.fileType?.startsWith("image/");
    const hasFile = !!message.fileUrl;

    return (
        <div className={`group flex items-end gap-1 ${isMine ? "justify-end" : "justify-start"}`}>
            {/* Delete button with AlertDialog - only for own messages */}
            {isMine && onDelete && (
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <button
                            type="button"
                            className="p-1 rounded transition-all mb-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            title="Eliminar mensaje"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar este mensaje?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. El mensaje será eliminado permanentemente.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => onDelete(message.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Eliminar
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            <div
                className={`max-w-[75%] rounded-2xl p-1 shadow-sm border ${isMine
                    ? "bg-primary text-primary-foreground rounded-br-md border-primary-foreground/10"
                    : "bg-background rounded-bl-md border-border"
                    }`}
            >
                {/* Image message */}
                {isImage && message.fileUrl && (
                    <div className="rounded-xl overflow-hidden mb-1 border border-black/5 dark:border-white/5">
                        <img 
                            src={message.fileUrl} 
                            alt={message.fileName || "Imagen"} 
                            className="max-h-60 w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                            onClick={() => window.open(message.fileUrl, '_blank')}
                        />
                    </div>
                )}

                {/* File message (non-image) */}
                {hasFile && !isImage && (
                    <a 
                        href={message.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`flex items-center gap-3 p-3 rounded-xl mb-1 transition-colors ${
                            isMine ? "bg-primary-foreground/10 hover:bg-primary-foreground/20" : "bg-muted hover:bg-muted/80"
                        }`}
                    >
                        <div className={`h-10 w-10 flex items-center justify-center rounded-lg ${
                            isMine ? "bg-primary-foreground/20" : "bg-background shadow-xs"
                        }`}>
                            <FileIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0 mr-4">
                            <p className="text-xs font-semibold truncate uppercase tracking-wider opacity-60">Archivo</p>
                            <p className="text-sm font-medium truncate">{message.fileName}</p>
                        </div>
                        <Download className="h-4 w-4 opacity-50 shrink-0" />
                    </a>
                )}

                <div className="px-3 py-1.5 space-y-0.5">
                    {/* Sender label */}
                    <div className="flex items-center gap-2">
                        <p
                            className={`text-[10px] font-bold uppercase tracking-tight ${isMine ? "text-primary-foreground/60" : "text-muted-foreground/80"
                                }`}
                        >
                            {isMine ? (
                                "Tú"
                            ) : (
                                <Suspense fallback="...">
                                    <FriendEmail friendUID={message.senderId} />
                                </Suspense>
                            )}
                        </p>
                    </div>

                    {/* Message text */}
                    {message.text && (
                        <p className="text-sm leading-relaxed break-words font-normal">
                            {message.text}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};
export default MessageChat;