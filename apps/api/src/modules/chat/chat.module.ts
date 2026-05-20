import { Module } from "@nestjs/common";
import { ChatController } from "./chat.controller";
import { SearchModule } from "../search/search.module";

@Module({
  imports: [SearchModule],
  controllers: [ChatController],
})
export class ChatModule {}
