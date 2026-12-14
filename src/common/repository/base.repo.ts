import type { UpdateOptions } from "mongodb";
import {
  type CreateOptions,
  type DeleteResult,
  type HydratedDocument,
  Model,
  type MongooseUpdateQueryOptions,
  type ProjectionType,
  type QueryFilter,
  type QueryOptions,
  type RootFilterQuery,
  type Types,
  type UpdateQuery,
  type UpdateWithAggregationPipeline,
  type UpdateWriteOpResult,
} from "mongoose";
import type { IPagination } from "../interface";

export abstract class BaseRepository<TRawDocType> {
  constructor(protected model: Model<TRawDocType>) {}

  async create({
    data,
  }: {
    data: Partial<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType>>;
  async create({
    data,
    options,
  }: {
    data: Partial<TRawDocType>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TRawDocType>[]>;
  async create({
    data,
    options,
  }: {
    data: Partial<TRawDocType> | Partial<TRawDocType>[];
    options?: CreateOptions;
  }): Promise<
    HydratedDocument<TRawDocType> | HydratedDocument<TRawDocType>[]
  > {
    return await this.model.create(data as any, options);
  }

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> | null | undefined;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findOne(filter, projection, options);
  }

  async findById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId | string;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> | null | undefined;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findById(id, projection, options);
  }

  async find({
    filter = {},
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> | null | undefined;
  }): Promise<HydratedDocument<TRawDocType>[]> {
    return await this.model.find(filter, projection, options);
  }

  async countDocuments({
    filter = {},
  }: {
    filter?: RootFilterQuery<TRawDocType>;
  }): Promise<number> {
    return await this.model.countDocuments(filter);
  }

  async pagination({
    filter = {},
    projection,
    options,
    page,
    limit,
  }: {
    filter?: QueryFilter<TRawDocType>;
    projection?: ProjectionType<TRawDocType> | null | undefined;
    options?: QueryOptions<TRawDocType> | null | undefined;
    page?: number | undefined;
    limit?: number | undefined;
  }): Promise<IPagination<HydratedDocument<TRawDocType>>> {
    page = Number(page) || 1;
    limit = Number(limit) || 10;
    const skip = (page - 1) * limit;

    const data = await this.find({
      filter,
      projection,
      options: {
        ...options,
        limit,
        skip,
      },
    });

    const count = await this.countDocuments({ filter });
    const totalPages = Math.ceil(count / limit);

    return {
      data,
      meta: {
        documentsCount: count,
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline;
    options?: (UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>) | null;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, update, options);
  }

  async updateMany({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline;
    options?: (UpdateOptions & MongooseUpdateQueryOptions<TRawDocType>) | null;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateMany(filter, update, options);
  }

  async deleteOne({
    filter,
  }: {
    filter?: QueryFilter<TRawDocType>;
  }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter);
  }

  async deleteMany({
    filter,
  }: {
    filter: QueryFilter<TRawDocType>;
  }): Promise<DeleteResult> {
    return await this.model.deleteMany(filter);
  }

  async findOneAndUpdate({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDocType>;
    update: UpdateQuery<TRawDocType>;
    options?: QueryOptions<TRawDocType>;
  }): Promise<HydratedDocument<TRawDocType> | null> {
    return await this.model.findOneAndUpdate(filter, update, options);
  }
}