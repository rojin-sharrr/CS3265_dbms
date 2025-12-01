-- Function 1: Add hotel
INSERT INTO `hotels`
        (`name`, `address_street`, `address_city`, `address_state`, `address_zip`)
    VALUES
        ({hotel_name}, {street_address}, {city}, {state}, {zip_code});

-- Function 2: Upsert room with amenities
INSERT INTO `rooms`
        (`hotel_id`, `number`, `price`)
    VALUES
        ({hotel_id}, {room_number}, {price})
    ON DUPLICATE KEY UPDATE
        price = VALUES(`price`);
-- if 'remove_amentities`:
DELETE FROM `room_amenities`
    WHERE
        `hotel_id` = {hotel_id}
        AND `room_number` = {room_number}
        AND `name` IN ({remove_amenities});
-- if 'add_amenities`:
INSERT INTO `room_amenities`
        (`hotel_id`, `room_number`, `name`)
    VALUES
        {for amenity in add_amenities ({hotel_id}, {room_number}, {amenity})}
    ON DUPLICATE KEY UPDATE
        `name` = `name`;

-- Function 3: Delete room safely
SELECT
        `bookings`.`id` 
    FROM `bookings_for_rooms`
    INNER JOIN `bookings` ON
        `bookings`.`id` = `bookings_for_rooms`.`booking_id`
    WHERE
        `bookings_for_rooms`.`hotel_id` = {hotel_id}
        AND `bookings_for_rooms`.`room_number` = {room_number}
        AND `bookings`.`check_in` >= CURRENT_DATE();
-- if no results:
DELETE FROM `rooms`
    WHERE
        `hotel_id` = {hotel_id}
        AND `room_number` = {room_number};

-- Function 4: Register customer
INSERT INTO `customers`
        (`name`, `email`)
    VALUES
        ({name}, {email});
-- if phone_numbers:
INSERT INTO `customer_phone_numbers`
        (`customer_id`, `number`)
    VALUES
        {for phone_number in phone_numbers (LAST_INSERT_ID(), {phone_number})};

-- Function 5: Search availability
SELECT
        `rooms`.`hotel_id`,
        `rooms`.`number`,
        `rooms`.`price`,
        (
            SELECT
                JSON_ARRAYAGG(`room_amenities`.`name`)
            FROM `room_amenities`
            WHERE
                `room_amenities`.`hotel_id` = `rooms`.`hotel_id`
                AND `room_amenities`.`room_number` = `rooms`.`number`
        ) `amenities` 
    FROM `rooms`
    WHERE
        (
            SELECT
                COALESCE(SUM(`bookings`.`check_in` < {check_out} AND `bookings`.`check_out` > {check_in}), 0)
            FROM `bookings_for_rooms`
            INNER JOIN `bookings` ON
                `bookings`.`id` = `bookings_for_rooms`.`booking_id`
            WHERE
                `bookings_for_rooms`.`hotel_id` = `rooms`.`hotel_id`
                AND `bookings_for_rooms`.`room_number` = `rooms`.`number`
        ) = 0
        AND
        {if hotel_id (`rooms`.`hotel_id` = {hotel_id})}
        AND
        {if max_price (`rooms`.`price` <= {max_price})}
        AND
        {if required_amenities (
            SELECT 
                COUNT(*)
            FROM `room_amenities` 
            WHERE
                `room_amenities`.`hotel_id` = `rooms`.`hotel_id`
                AND `room_amenities`.`room_number` = `rooms`.`number`
                AND `room_amenities`.`name` IN ({required_amenities})
        ) = {|required_amenities|}};


-- Function 6: Create booking
-- after validation:
INSERT INTO `bookings`
        (`customer_id`, `amount`, `check_in`, `check_out`)
    VALUES
        ({customer_id}, {total_amount}, {check_in}, {check_out});
INSERT INTO `bookings_for_rooms`
        (`hotel_id`, `room_number`, `booking_id`)
    VALUES
        {for hotel_id, room_number in rooms_to_book ({hotel_id}, {room_number}, LAST_INSERT_ID())};

-- Function 7: Modify booking
-- after validation:
-- if 'remove_rooms`:
DELETE FROM `bookings_for_rooms`
    WHERE
        `booking_id` = {booking_id}
        AND (`hotel_id`, `room_number`) IN ({for hotel_id, room_number in remove_rooms ({hotel_id}, {room_number})})
-- if 'add_rooms`:
INSERT INTO `bookings_for_rooms`
        (`hotel_id`, `room_number`, `booking_id`)
    VALUES
        {for hotel_id, room_number in add_rooms ({hotel_id}, {room_number}, {booking_id})}
    ON DUPLICATE KEY UPDATE
        `booking_id` = `booking_id`;
-- compute total_amount:
SELECT
        COALESCE(SUM(`rooms`.`price`), 0)
    FROM `bookings_for_rooms`
    LEFT JOIN `rooms` ON
        `rooms`.`hotel_id` = `bookings_for_rooms`.`hotel_id`
        AND `rooms`.`number` = `bookings_for_rooms`.`room_number`
    WHERE
        `bookings_for_rooms`.`booking_id` = {booking_id};
UPDATE `bookings`
    SET
        `amount` = {total_amount}
        {if new_check_in `check_in` = {new_check_in}}
        {if new_check_out `check_out` = {new_check_out}} 
    WHERE
        `bookings`.`id` = {booking_id};

-- Function 8: Cancel booking
-- will fail if payments exist, will delete all dependent rows:
DELETE FROM `bookings`
    WHERE
        `id` = {booking_id};

-- Function 9: Record payment
-- compute outstanding:
SELECT
        `bookings`.`amount` - COALESCE(SUM(`payments`.`amount`), 0)
    FROM `bookings`
    LEFT JOIN `payments` ON
        `payments`.`booking_id` = `bookings`.`id`
    WHERE `bookings`.`id` = {booking_id}
    GROUP BY `bookings`.`id`;
-- after validation:
INSERT INTO `payments`
    (
        `booking_id`,
        `amount`,
        `date`,
        `method`,
        `card_number`,
        `card_expiry`,
        `card_holder`,
        `cash_receipt`,
        `online_transaction`, 
        `online_provider`
    )
    VALUES
    (
        {booking_id},
        {amount},
        {date},
        {method},
        {card_number},
        {card_expiry},
        {card_holder},
        {cash_receipt},
        {online_transaction},
        {online_provider}
    );

-- Function 10: Get Customer Itinerary Or Booking
SELECT
        `bookings`.`id`,
        `bookings`.`check_in`,
        `bookings`.`check_out`,
        `bookings`.`amount`,
        (
            SELECT
                COALESCE(SUM(`payments`.`amount`), 0)
            FROM `payments`
            WHERE
                `payments`.`booking_id` = `bookings`.`id`
        ) `paid`,
        JSON_ARRAYAGG(
            JSON_OBJECT(
                'hotel_id', `bookings_for_rooms`.`hotel_id`,
                'room_number', `bookings_for_rooms`.`room_number`
            )
        )
    FROM `bookings`
    INNER JOIN `customers` ON
        `customers`.`id` = `bookings`.`customer_id`
    INNER JOIN `bookings_for_rooms` ON
        `bookings_for_rooms`.`booking_id` = `bookings`.`id`
    WHERE
        {if customer_id `customers`.`id` = {customer_id}}
        {if customer_email `customers`.`email` = {customer_email}}
        {if booking_id `bookings`.`id` = {booking_id}}
    GROUP BY
        `bookings`.`id`;

-- Function 11: List unpaid or partially paid bookings
SELECT
        `bookings`.`id` `booking_id`,
        `bookings`.`amount`,
        (
            SELECT
                COALESCE(SUM(`payments`.`amount`), 0)
            FROM `payments`
            WHERE
                `payments`.`booking_id` = `bookings`.`id`
        ) `paid`,
        `customers`.`id` `cutomer_id`,
        `customers`.`name`,
        `customers`.`email`,
        (
            SELECT
                JSON_ARRAYAGG(`customer_phone_numbers`.`number`)
            FROM `customer_phone_numbers`
            WHERE
                `customer_phone_numbers`.`customer_id` = `customers`.`id`
        ) `phone_numbers`
    FROM `bookings`
    INNER JOIN `customers` ON
        `customers`.`id` = `bookings`.`customer_id`
    WHERE
        (
            SELECT
                COALESCE(SUM(`payments`.`amount`), 0)
            FROM `payments`
            WHERE
                `payments`.`booking_id` = `bookings`.`id`
        ) < `bookings`.`amount`
        AND
        {if hotel_id EXISTS (
            SELECT *
            FROM `bookings_for_rooms`
            WHERE
                `bookings_for_rooms`.`booking_id` = `bookings`.`id`
                AND `bookings_for_rooms`.`hotel_id` = {hotel_id}
        )}
        AND
        {if date_range `bookings`.`check_in` >= {date_range.start} AND `bookings`.`check_out` <= {date_range.end}}

-- Function 12: Revenue And Occupancy Report
-- revenue:
SELECT
        `payments`.`date`,
        SUM(`payments`.`amount`),
    FROM `payments`
    INNER JOIN `bookings` ON
        `bookings`.`id` = `payments`.`booking_id`
    WHERE
        `payments`.`date` >= {start_date}
        AND `payments`.`date` <= {end_date}
        {if hotel_id AND EXISTS (
            SELECT *
            FROM `bookings_for_room`
            WHERE
                `bookings_for_rooms`.`booking_id` = `bookings`.`id`
                AND `bookings_for_rooms`.`hotel_id` = {hotel_id}
        )}
    GROUP BY
        `payments`.`date`;
-- occupancy
-- would faster to just fetch all bookings intersecting the date range and do the occupancy calculations outside of SQL
-- occupies:
WITH RECURSIVE `date_range` AS (
    SELECT {start_date} AS `date`
    UNION ALL
    SELECT DATE_ADD(`date`, INTERVAL 1 DAY)
    FROM `date_range`
    WHERE `date` < {end_date} 
)
SELECT
        `date_range`.`date`,
        SUM(NOT `bookings_for_rooms`.`room_number` IS NULL) `occupied`
    FROM `date_range`
    LEFT JOIN `bookings` ON
        `bookings`.`check_in` <= `date_range`.`date`
        AND `bookings`.`check_out` > `date_range`.`date`
    LEFT JOIN `bookings_for_rooms` ON
        `bookings_for_rooms`.`booking_id` = `bookings`.`id`
        AND
        {if hotel_id `bookings_for_rooms`.`hotel_id` = {hotel_id}}
    GROUP BY
        `date_range`.`date`;
-- total:
SELECT
        COUNT(*) `total`
    FROM `rooms`
    WHERE
        {if hotel_id `rooms`.`hotel_id` = {hotel_id}};