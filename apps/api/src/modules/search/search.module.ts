import { Module } from "@nestjs/common";
import { SearchController } from "./search.controller";
import { SearchService } from "./search.service";
import { QueryResolverService } from "./query-resolver.service";
import { RankingService } from "./ranking.service";

@Module({
  controllers: [SearchController],
  providers: [SearchService, QueryResolverService, RankingService],
  exports: [SearchService, QueryResolverService],
})
export class SearchModule {}
