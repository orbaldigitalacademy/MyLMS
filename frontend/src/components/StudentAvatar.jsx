import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export default function StudentAvatar({ user, className }) {
  const name = (user?.name || user?.full_name || "").trim() || "Student";
  const parts = name.split(/\s+/);
  const initials = [
    parts[0],
    ...(parts.length > 1 ? [parts[parts.length - 1]] : []),
  ]
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();

  return (
    <Avatar className={className} data-testid="student-avatar">
      {user?.avatar_url && (
        <AvatarImage
          key={user.avatar_url}
          src={user.avatar_url}
          alt={`Profile picture of ${name}`}
          className="object-cover"
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback
        className="bg-blue-100 font-bold text-blue-950"
        aria-label={name}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
