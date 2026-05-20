import { Body, Controller, Post } from "@nestjs/common";
import { IsString, MinLength } from "class-validator";
import { QueryResolverService } from "../search/query-resolver.service";

class ResolveQueryDto {
  @IsString()
  @MinLength(1)
  query!: string;
}

@Controller("chat")
export class ChatController {
  constructor(private readonly resolver: QueryResolverService) {}

  @Post("resolve-query")
  async resolveQuery(@Body() dto: ResolveQueryDto) {
    const intent = await this.resolver.resolve(dto.query);
    return { intent };
  }
}
