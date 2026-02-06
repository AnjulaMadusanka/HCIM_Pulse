/**
 * File storage service
 *
 * TODO: Improve this as a SOLID class
 * (i.e make this loosely coupled with aws-sdk)
 */

import { AWSError, S3 } from "aws-sdk";
import { PromiseResult } from "aws-sdk/lib/request";

import multer from "multer";

import accessEnv from "config/accessEnv";

export interface PartUploadConfig {
    bucket: string;
    key: string;
    uploadId: string;
    partNumber: number;
    contentLength: number;
    startByte: number;
    endByte: number;
    mimeType: string;
    body: Buffer;
}

export interface CompleteMultipartUploadConfig {
    bucket: string;
    key: string;
    uploadId: string;
    multipartUpload: object;
}
/**
 * File handling middleware configurations
 */
export const storageEngine = multer.memoryStorage();

/**
 * File storage buckets
 */
export const PROFILE_IMAGE_BUCKET = `${accessEnv(
    "STORAGE_BUCKET_PREFIX",
    "hcim"
)}-profile-images-${accessEnv("STORAGE_ENVIRONMENT", "production")}`;

export const FILE_BUCKET = `${accessEnv(
    "STORAGE_BUCKET_PREFIX",
    "hcim"
)}-files-${accessEnv("STORAGE_ENVIRONMENT", "production")}`;

export const generateImageStringFromImageObject = (
    imageObject: S3.GetObjectOutput
): string => {
    const contentType = imageObject.ContentType;
    const imageData = imageObject.Body?.toString("base64");
    return `data: ${contentType};base64,${imageData}`;
};

class FileStorage {
    public connection: S3;

    constructor() {
        try {
            this.connection = new S3({
                endpoint: accessEnv("STORAGE_ENDPOINT"),
                region: accessEnv("STORAGE_REGION", "us-east-1"),
                accessKeyId: accessEnv("STORAGE_ACCESS_KEY"),
                secretAccessKey: accessEnv("STORAGE_SECRET_KEY"),
                s3ForcePathStyle: true,
                signatureVersion: "v4",
            });
        } catch (error) {
            throw error;
        }
    }

    public createBucket(
        bucketName: string
    ): Promise<PromiseResult<S3.CreateBucketOutput, AWSError>> {
        return this.connection
            .createBucket({
                Bucket: bucketName,
            })
            .promise();
    }

    public async doesBucketExist(bucketName: string): Promise<boolean> {
        try {
            await this.connection.headBucket({ Bucket: bucketName }).promise();
            return true;
        } catch (error) {
            if (error.statusCode === 404) {
                return false;
            }
            throw error;
        }
    }

    public async doesObjectExist(
        bucketName: string,
        objectKey: string,
        eTag?: string
    ): Promise<boolean> {
        try {
            const params: S3.HeadObjectRequest = eTag
                ? { Bucket: bucketName, Key: objectKey, IfMatch: eTag }
                : {
                      Bucket: bucketName,
                      Key: objectKey,
                  };
            await this.connection.headObject(params).promise();
            return true;
        } catch (error) {
            if (error && error.statusCode === 404) {
                return false;
            }
            throw error;
        }
    }

    /**
     * Uploads an arbitrarily sized buffer, blob, or stream,
     * using intelligent concurrent handling of parts if the payload is large enough.
     * (If you are parsing base64 string data - objects stored will not be previewable.)
     * @param bucketName - Bucket Name.
     * @param file - Object data.
     * @param objectKey - Object key Name to be saved in the storage.
     */
    public upload(
        bucketName: string,
        file: S3.Body,
        objectKey: string
    ): Promise<S3.ManagedUpload.SendData> {
        return this.connection
            .upload({
                Bucket: bucketName,
                Key: objectKey.toString(),
                Body: file,
            })
            .promise();
    }

    public putObject(
        bucketName: string,
        file: S3.Body,
        objectKey: string
    ): Promise<PromiseResult<S3.GetObjectOutput, AWSError>> {
        return this.connection
            .putObject({
                Bucket: bucketName,
                Key: objectKey.toString(),
                Body: file,
            })
            .promise();
    }

    public getObject(
        bucketName: string,
        objectKey: string,
        eTag?: string
    ): Promise<PromiseResult<S3.GetObjectOutput, AWSError>> {
        const params: S3.GetObjectRequest = eTag
            ? { Bucket: bucketName, Key: objectKey, IfMatch: eTag }
            : {
                  Bucket: bucketName,
                  Key: objectKey,
              };
        return this.connection.getObject(params).promise();
    }

    public getSignedUrl(
        bucketName: string,
        objectKey: string,
        fileName: string
    ): Promise<string> {
        const params = {
            Bucket: bucketName,
            Key: objectKey,
            ResponseContentDisposition:
                'attachment; filename ="' + fileName + '"',
        };
        return this.connection.getSignedUrlPromise("getObject", params);
    }

    public getImageSignedUrl(
        bucketName: string,
        objectKey: string
    ): Promise<string> {
        const params = {
            Bucket: bucketName,
            Key: objectKey,
        };
        return this.connection.getSignedUrlPromise("putObject", params);
    }

    public deleteObject(
        bucketName: string,
        objectKey: string
    ): Promise<PromiseResult<S3.GetObjectOutput, AWSError>> {
        return this.connection
            .deleteObject({
                Bucket: bucketName,
                Key: objectKey,
            })
            .promise();
    }

    public createMultipartUpload(
        bucketName: string,
        key: string,
        contentType: string
    ): Promise<PromiseResult<S3.CreateMultipartUploadOutput, AWSError>> {
        const params = {
            Bucket: bucketName,
            Key: key,
            ContentType: contentType,
        };
        return this.connection.createMultipartUpload(params).promise();
    }

    public uploadPart(
        partUploadConfig: PartUploadConfig
    ): Promise<PromiseResult<S3.UploadPartOutput, AWSError>> {
        const params = {
            Bucket: partUploadConfig.bucket,
            Key: partUploadConfig.key,
            PartNumber: partUploadConfig.partNumber,
            UploadId: partUploadConfig.uploadId,
            Body: partUploadConfig.body,
            ContentLength: partUploadConfig.contentLength,
        };
        return this.connection.uploadPart(params).promise();
    }

    public setCompleteMultipartUpload(
        actionConfig: CompleteMultipartUploadConfig
    ): Promise<PromiseResult<S3.CompleteMultipartUploadOutput, AWSError>> {
        const params = {
            Bucket: actionConfig.bucket,
            Key: actionConfig.key,
            UploadId: actionConfig.uploadId,
            MultipartUpload: actionConfig.multipartUpload,
        };
        return this.connection.completeMultipartUpload(params).promise();
    }
}

export default FileStorage;
